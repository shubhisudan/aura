"""RAG Engine with Knowledge Graph integration for context-grounded responses."""

from typing import Any, Dict, List, Optional

try:
    from neo4j import GraphDatabase
    NEO4J_AVAILABLE = True
except ImportError:
    NEO4J_AVAILABLE = False
    GraphDatabase = None

from app.config import settings


class RAGEngine:
    """Retrieval-Augmented Generation engine using Neo4j Knowledge Graph."""
    
    def __init__(self) -> None:
        self.settings = settings
        self.driver = None
        if self._is_neo4j_configured() and NEO4J_AVAILABLE:
            try:
                self.driver = GraphDatabase.driver(
                    self.settings.neo4j_uri,
                    auth=(self.settings.neo4j_user, self.settings.neo4j_password)
                )
                # Verify connection
                self.driver.verify_connectivity()
            except Exception as e:
                print(f"Warning: Could not connect to Neo4j: {e}. RAG will use mock data.")
                self.driver = None
    
    def _is_neo4j_configured(self) -> bool:
        """Check if Neo4j is properly configured."""
        return (
            self.settings.neo4j_uri != "bolt://localhost:7687" or
            self.settings.neo4j_password != "password"
        ) or not self.settings.mock_providers_enabled
    
    async def get_context(self, query: str, user_id: Optional[int] = None) -> Dict[str, Any]:
        """
        Retrieve relevant context from knowledge graph based on query.
        
        Maps relationships between:
        - GL Accounts
        - Ongoing Projects
        - Vendors
        - Departments
        """
        if not self.driver:
            # Return mock context if Neo4j not available
            return self._get_mock_context(query)
        
        try:
            with self.driver.session() as session:
                # Extract entities from query
                entities = self._extract_entities(query)
                
                # Query knowledge graph for relevant relationships
                context = {
                    "entities": entities,
                    "relationships": [],
                    "financial_data": {},
                    "gl_accounts": [],
                    "projects": [],
                    "vendors": [],
                    "departments": []
                }
                
                # Query for GL Accounts
                if any(keyword in query.lower() for keyword in ["account", "gl", "ledger", "balance"]):
                    gl_results = session.run("""
                        MATCH (gl:GLAccount)
                        WHERE toLower(gl.name) CONTAINS $query OR toLower(gl.code) CONTAINS $query
                        RETURN gl.name as name, gl.code as code, gl.balance as balance
                        LIMIT 10
                    """, query=query.lower())
                    context["gl_accounts"] = [dict(record) for record in gl_results]
                
                # Query for Projects
                if any(keyword in query.lower() for keyword in ["project", "initiative", "campaign"]):
                    project_results = session.run("""
                        MATCH (p:Project)
                        WHERE toLower(p.name) CONTAINS $query OR toLower(p.status) CONTAINS $query
                        RETURN p.name as name, p.status as status, p.budget as budget, p.spent as spent
                        LIMIT 10
                    """, query=query.lower())
                    context["projects"] = [dict(record) for record in project_results]
                
                # Query for Vendors
                if any(keyword in query.lower() for keyword in ["vendor", "supplier", "contractor"]):
                    vendor_results = session.run("""
                        MATCH (v:Vendor)
                        WHERE toLower(v.name) CONTAINS $query
                        RETURN v.name as name, v.category as category, v.total_spend as total_spend
                        LIMIT 10
                    """, query=query.lower())
                    context["vendors"] = [dict(record) for record in vendor_results]
                
                # Query for Departments
                if any(keyword in query.lower() for keyword in ["department", "dept", "division"]):
                    dept_results = session.run("""
                        MATCH (d:Department)
                        WHERE toLower(d.name) CONTAINS $query
                        RETURN d.name as name, d.budget as budget, d.head as head
                        LIMIT 10
                    """, query=query.lower())
                    context["departments"] = [dict(record) for record in dept_results]
                
                # Query for relationships
                relationship_results = session.run("""
                    MATCH (a)-[r]->(b)
                    WHERE toLower(a.name) CONTAINS $query OR toLower(b.name) CONTAINS $query
                    RETURN type(r) as relationship, a.name as from, b.name as to
                    LIMIT 20
                """, query=query.lower())
                context["relationships"] = [dict(record) for record in relationship_results]
                
                return context
        except Exception as e:
            print(f"Error querying knowledge graph: {e}")
            return self._get_mock_context(query)
    
    def _extract_entities(self, query: str) -> List[str]:
        """Extract potential entities from query."""
        entities = []
        query_lower = query.lower()
        
        # Common financial entities
        financial_keywords = {
            "gl account": "GL Account",
            "general ledger": "GL Account",
            "project": "Project",
            "vendor": "Vendor",
            "supplier": "Vendor",
            "department": "Department",
            "dept": "Department"
        }
        
        for keyword, entity_type in financial_keywords.items():
            if keyword in query_lower:
                entities.append(entity_type)
        
        return entities
    
    def _get_mock_context(self, query: str) -> Dict[str, Any]:
        """Return mock context when Neo4j is not available."""
        return {
            "entities": self._extract_entities(query),
            "relationships": [
                {"relationship": "HAS_PROJECT", "from": "Engineering", "to": "Q4 Product Launch"},
                {"relationship": "USES_VENDOR", "from": "Marketing", "to": "Creative Agency Inc"},
                {"relationship": "BELONGS_TO", "from": "GL-4010", "to": "Sales Department"}
            ],
            "financial_data": {
                "total_revenue": 125000,
                "total_expenses": 45000,
                "net_income": 80000
            },
            "gl_accounts": [
                {"name": "Accounts Receivable", "code": "GL-1200", "balance": 50000},
                {"name": "Accounts Payable", "code": "GL-2100", "balance": 25000}
            ],
            "projects": [
                {"name": "Q4 Product Launch", "status": "Active", "budget": 100000, "spent": 75000},
                {"name": "Marketing Campaign", "status": "Active", "budget": 50000, "spent": 30000}
            ],
            "vendors": [
                {"name": "Creative Agency Inc", "category": "Marketing", "total_spend": 15000},
                {"name": "Cloud Services Ltd", "category": "IT", "total_spend": 25000}
            ],
            "departments": [
                {"name": "Engineering", "budget": 200000, "head": "John Doe"},
                {"name": "Marketing", "budget": 100000, "head": "Jane Smith"}
            ]
        }
    
    async def initialize_knowledge_graph(self) -> bool:
        """Initialize the knowledge graph with sample data structure."""
        if not self.driver:
            return False
        
        try:
            with self.driver.session() as session:
                # Create constraints
                session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (gl:GLAccount) REQUIRE gl.code IS UNIQUE")
                session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (p:Project) REQUIRE p.id IS UNIQUE")
                session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (v:Vendor) REQUIRE v.id IS UNIQUE")
                session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (d:Department) REQUIRE d.name IS UNIQUE")
                
                # Create sample GL Accounts
                session.run("""
                    MERGE (gl1:GLAccount {code: 'GL-1200', name: 'Accounts Receivable', balance: 50000})
                    MERGE (gl2:GLAccount {code: 'GL-2100', name: 'Accounts Payable', balance: 25000})
                    MERGE (gl3:GLAccount {code: 'GL-4010', name: 'Sales Revenue', balance: 125000})
                """)
                
                # Create sample Projects
                session.run("""
                    MERGE (p1:Project {id: 'PROJ-001', name: 'Q4 Product Launch', status: 'Active', budget: 100000, spent: 75000})
                    MERGE (p2:Project {id: 'PROJ-002', name: 'Marketing Campaign', status: 'Active', budget: 50000, spent: 30000})
                """)
                
                # Create sample Vendors
                session.run("""
                    MERGE (v1:Vendor {id: 'VEND-001', name: 'Creative Agency Inc', category: 'Marketing', total_spend: 15000})
                    MERGE (v2:Vendor {id: 'VEND-002', name: 'Cloud Services Ltd', category: 'IT', total_spend: 25000})
                """)
                
                # Create sample Departments
                session.run("""
                    MERGE (d1:Department {name: 'Engineering', budget: 200000, head: 'John Doe'})
                    MERGE (d2:Department {name: 'Marketing', budget: 100000, head: 'Jane Smith'})
                    MERGE (d3:Department {name: 'Sales', budget: 150000, head: 'Bob Johnson'})
                """)
                
                # Create relationships
                session.run("""
                    MATCH (d:Department {name: 'Engineering'}), (p:Project {name: 'Q4 Product Launch'})
                    MERGE (d)-[:HAS_PROJECT]->(p)
                """)
                
                session.run("""
                    MATCH (d:Department {name: 'Marketing'}), (v:Vendor {name: 'Creative Agency Inc'})
                    MERGE (d)-[:USES_VENDOR]->(v)
                """)
                
                session.run("""
                    MATCH (gl:GLAccount {code: 'GL-4010'}), (d:Department {name: 'Sales'})
                    MERGE (gl)-[:BELONGS_TO]->(d)
                """)
                
                return True
        except Exception as e:
            print(f"Error initializing knowledge graph: {e}")
            return False
    
    def close(self) -> None:
        """Close the Neo4j driver connection."""
        if self.driver:
            self.driver.close()

