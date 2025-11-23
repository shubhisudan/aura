"""LLM agent with lightweight reasoning + tool dispatch."""

from __future__ import annotations

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False
    genai = None

import asyncio
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from app.config import settings
from app.services.financial_data import FinancialDataService
from app.services.rag_engine import RAGEngine


@dataclass
class AgentAction:
    name: str
    input: Dict[str, Any]
    result: Dict[str, Any]


class LLMAgentService:
    def __init__(self, financial_service: Optional[FinancialDataService] = None, rag_engine: Optional[RAGEngine] = None) -> None:
        self.settings = settings
        self.financial_service = financial_service or FinancialDataService()
        self.rag_engine = rag_engine or RAGEngine()
        
        if self.settings.use_gemini and GEMINI_AVAILABLE:
            try:
                genai.configure(api_key=self.settings.gemini_api_key)
                # Try gemini-2.0-flash-exp first, fallback to gemini-1.5-flash if not available
                try:
                    self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
                    print("✅ Initialized Gemini 2.0 Flash Exp model")
                except Exception as e:
                    print(f"⚠️ Gemini 2.0 not available, using 1.5 Flash: {e}")
                    self.model = genai.GenerativeModel('gemini-1.5-flash')
                    print("✅ Initialized Gemini 1.5 Flash model")
            except Exception as e:
                print(f"❌ Failed to initialize Gemini: {e}")
                self.model = None
        else:
            self.model = None
            if not GEMINI_AVAILABLE:
                print("⚠️ google-generativeai package not installed. Install with: pip install google-generativeai")
            elif not self.settings.gemini_api_key:
                print("ℹ️ GEMINI_API_KEY not configured")

    async def generate(self, prompt: str, user_id: Optional[int] = None) -> Dict[str, Any]:
        actions: List[AgentAction] = []
        summary = prompt
        lower = prompt.lower()

        # Use RAG engine to get relevant context
        context = await self.rag_engine.get_context(prompt, user_id=user_id)
        
        # Build enhanced prompt with context
        enhanced_prompt = self._build_enhanced_prompt(prompt, context)

        # Prioritize real Gemini if API key is available
        if self.settings.use_gemini and self.model:
            try:
                print(f"🤖 Using Gemini LLM for query: {prompt[:50]}...")
                print(f"📝 Enhanced prompt length: {len(enhanced_prompt)} chars")
                print(f"🔑 Model initialized: {self.model is not None}")
                
                # Use Gemini for intelligent response generation
                # Run in executor since generate_content is a blocking call
                loop = asyncio.get_event_loop()
                
                # Configure safety settings to allow more content (for financial assistant)
                # Use dictionary format which is more compatible
                def _generate():
                    return self.model.generate_content(
                        enhanced_prompt,
                        generation_config={
                            "temperature": 0.7,
                            "top_p": 0.95,
                            "top_k": 40,
                            "max_output_tokens": 1024,
                        }
                    )
                
                response = await loop.run_in_executor(None, _generate)
                
                print(f"📦 Response object type: {type(response)}")
                
                # Check if response was blocked by safety filters
                if hasattr(response, 'prompt_feedback'):
                    feedback = response.prompt_feedback
                    if feedback and hasattr(feedback, 'block_reason') and feedback.block_reason:
                        raise Exception(f"Prompt blocked by safety filters: {feedback.block_reason}")
                
                # Check candidates for blocking
                if hasattr(response, 'candidates') and response.candidates:
                    candidate = response.candidates[0]
                    if hasattr(candidate, 'finish_reason'):
                        if candidate.finish_reason == 3:  # SAFETY
                            raise Exception("Response blocked by safety filters")
                        elif candidate.finish_reason == 4:  # RECITATION
                            raise Exception("Response blocked due to recitation")
                
                # Extract text from response - standard Gemini API pattern
                if not response:
                    raise Exception("None response from Gemini")
                
                # Standard way to get text from Gemini response
                if hasattr(response, 'text') and response.text:
                    summary = response.text.strip()
                elif hasattr(response, 'candidates') and response.candidates and len(response.candidates) > 0:
                    candidate = response.candidates[0]
                    if hasattr(candidate, 'content') and candidate.content:
                        if hasattr(candidate.content, 'parts') and candidate.content.parts:
                            # Get text from parts
                            text_parts = [part.text for part in candidate.content.parts if hasattr(part, 'text') and part.text]
                            if text_parts:
                                summary = ' '.join(text_parts).strip()
                            else:
                                raise Exception("No text found in response parts")
                        else:
                            raise Exception("No parts in candidate content")
                    else:
                        raise Exception("No content in candidate")
                else:
                    raise Exception("No text or candidates in response")
                
                if not summary or len(summary) == 0:
                    raise Exception("Empty response text from Gemini")
                
                print(f"✅ Gemini response received: {summary[:150]}...")
                
                # Extract actions from the response and user prompt
                actions = await self._extract_actions_from_response(prompt, summary)
                
                print(f"✅ Gemini response generated successfully with {len(actions)} actions")
            except Exception as e:
                # Fallback to rule-based if Gemini fails
                error_msg = str(e)
                error_type = type(e).__name__
                print(f"⚠️ Gemini error: {error_msg}")
                print(f"⚠️ Error type: {error_type}")
                print(f"⚠️ Full error details:")
                import traceback
                traceback.print_exc()
                
                # Try to provide a helpful response even on error
                summary = f"Based on your query about '{prompt[:50]}...', I can help you with financial analysis. "
                summary += "Let me provide some insights based on available data."
                actions = await self._rule_based_actions(prompt)
                
                # Add note about the error
                error_lower = error_msg.lower()
                if "api key" in error_lower or "authentication" in error_lower or "invalid" in error_lower:
                    summary += " (Note: Please check your GEMINI_API_KEY configuration)"
                elif "quota" in error_lower or "rate limit" in error_lower or "429" in error_msg:
                    summary += " (Note: API quota limit reached, using fallback)"
                elif "permission" in error_lower or "forbidden" in error_lower or "403" in error_msg:
                    summary += " (Note: API permission denied, check your API key permissions)"
                elif "empty" in error_lower or "none" in error_lower:
                    summary += " (Note: Empty response from Gemini API)"
                else:
                    summary += f" (Note: Gemini API error: {error_type})"
        else:
            # Fallback to rule-based matching
            if not self.settings.gemini_api_key:
                print("ℹ️ Using rule-based responses (GEMINI_API_KEY not configured)")
            elif not self.model:
                print("ℹ️ Using rule-based responses (Gemini model not initialized)")
            else:
                print("ℹ️ Using rule-based responses (use_gemini=False)")
            actions = await self._rule_based_actions(prompt)
            summary = await self._rule_based_summary(prompt, actions)

        return {
            "message": summary,
            "actions": [action.__dict__ for action in actions],
            "context": context,
            "mock": self.settings.enable_mock_llm,
        }

    def _build_enhanced_prompt(self, user_prompt: str, context: Dict[str, Any]) -> str:
        """Build an enhanced prompt with RAG context."""
        context_text = ""
        if context.get("entities"):
            context_text += f"\nRelevant entities: {', '.join(context.get('entities', []))}"
        if context.get("relationships"):
            context_text += f"\nRelevant relationships: {context.get('relationships')}"
        if context.get("financial_data"):
            context_text += f"\nFinancial context: {context.get('financial_data')}"
        
        enhanced = f"""You are Aura, an AI financial assistant for enterprise finance operations.
You have access to financial data from ERP systems, BI tools, and knowledge graphs.

User Query: {user_prompt}
{context_text}

Provide a helpful, accurate response based on the available context. If you need to query specific data,
indicate what actions should be taken."""
        return enhanced

    async def _extract_actions_from_response(self, prompt: str, response: str) -> List[AgentAction]:
        """Extract actionable items from the AI response."""
        actions: List[AgentAction] = []
        lower = prompt.lower()
        
        # Check for stock queries
        if "stock" in lower:
            symbol = self._extract_symbol(prompt)
            if symbol:
                quote = await self.financial_service.get_stock_quote(symbol)
                actions.append(AgentAction(name="stock_lookup", input={"symbol": symbol}, result=quote))
        
        # Check for financial data queries
        if any(keyword in lower for keyword in ["balance", "transaction", "expense", "revenue"]):
            actions.append(
                AgentAction(
                    name="financial_query",
                    input={"prompt": prompt},
                    result={"status": "query_executed", "response": response},
                )
            )
        
        return actions

    async def _rule_based_actions(self, prompt: str) -> List[AgentAction]:
        """Fallback rule-based action extraction."""
        actions: List[AgentAction] = []
        lower = prompt.lower()

        if "stock" in lower:
            symbol = self._extract_symbol(prompt)
            if symbol:
                quote = await self.financial_service.get_stock_quote(symbol)
                actions.append(AgentAction(name="stock_lookup", input={"symbol": symbol}, result=quote))
        elif "risk" in lower or "portfolio" in lower:
            actions.append(
                AgentAction(
                    name="risk_assessment",
                    input={"prompt": prompt},
                    result={"score": 0.58, "recommendation": "Consider diversifying into fixed income."},
                )
            )
        elif "expense" in lower:
            actions.append(
                AgentAction(
                    name="expense_advisor",
                    input={"prompt": prompt},
                    result={"categories": ["Housing", "Utilities", "Dining"], "tip": "Automate savings transfers."},
                )
            )
        
        return actions

    async def _rule_based_summary(self, prompt: str, actions: List[AgentAction]) -> str:
        """Generate summary from rule-based actions."""
        lower = prompt.lower()
        
        if actions:
            action = actions[0]
            if action.name == "stock_lookup":
                quote = action.result
                return f"{quote.get('symbol', 'Stock')} is currently ${quote.get('price', 'N/A')} {quote.get('currency', 'USD')}"
            elif action.name == "risk_assessment":
                return "Your risk posture is moderate. Diversify further to reduce drawdowns."
            elif action.name == "expense_advisor":
                return "Categorized your recent expenses into needs vs wants to improve savings."
        
        return "Here is a general financial insight based on your query."

    def _extract_symbol(self, text: str) -> Optional[str]:
        tokens = [token.strip(".,!?") for token in text.upper().split()]
        for token in tokens:
            if token.isalpha() and 2 <= len(token) <= 5:
                return token
        return None
