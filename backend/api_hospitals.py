import httpx

async def get_nearby_hospitals(location: str):
    url = f"https://nominatim.openstreetmap.org/search?format=json&q=hospital+in+{location}"
    headers = {"User-Agent": "AIHealthPredictionSystem/1.0"}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            data = response.json()
            hospitals = []
            for item in data[:10]: # Limit to 10 results
                hospitals.append({
                    "name": item.get("display_name").split(',')[0],
                    "address": item.get("display_name")
                })
            return hospitals
        except Exception as e:
            print(f"Error fetching hospitals: {e}")
            return []
