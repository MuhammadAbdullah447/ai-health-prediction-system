import httpx

async def get_medicine_suggestions(disease: str):
    # Sanitize disease name for API
    query_disease = disease.replace(" ", "+")
    url = f"https://api.fda.gov/drug/label.json?search=indications_pharmaceutical:{query_disease}&limit=5"
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            results = data.get("results", [])
            medicines = []
            for item in results:
                brand_name = item.get("openfda", {}).get("brand_name", ["Unknown"])[0]
                indications = item.get("indications_and_usage", ["No indication information available"])[0]
                # Clean up indications text
                indications = (indications[:300] + '...') if len(indications) > 300 else indications
                medicines.append({
                    "name": brand_name,
                    "indications": indications
                })
            return medicines
        except Exception as e:
            print(f"Error fetching medicines: {e}")
            return []
