import sys, os
sys.path.insert(0, os.path.abspath('backend'))
from app.integrations.usgs_earthquake_client import fetch_realtime_earthquakes
from app.integrations.flood_monitoring_client import fetch_realtime_floods
from app.integrations.drought_monitoring_client import fetch_realtime_droughts

def test_live():
    print("=== LIVE HAZARD CLIENT TEST ===")
    eqs = fetch_realtime_earthquakes()
    print(f"1. USGS Earthquakes: {len(eqs)} retrieved.")
    if eqs:
        print(f"   Source: {eqs[0].get('source')}")
        print(f"   Place: {eqs[0].get('place')}")
        print(f"   Magnitude: {eqs[0].get('magnitude')}")
        print(f"   Timestamp: {eqs[0].get('event_timestamp')}")
        print(f"   Coordinates: ({eqs[0].get('latitude')}, {eqs[0].get('longitude')})")

    floods = fetch_realtime_floods()
    print(f"\n2. Flood Basins: {len(floods)} tracked.")
    if floods:
        print(f"   Basin: {floods[0].get('river_name')} ({floods[0].get('state_name')})")
        print(f"   Affected Districts: {floods[0].get('affected_districts')}")
        print(f"   Current Discharge: {floods[0].get('current_discharge_m3s')} m3/s (Danger: {floods[0].get('danger_level_m3s')} m3/s)")
        print(f"   Status: {floods[0].get('water_level_status')}")
        print(f"   Source: {floods[0].get('source')}")

    droughts = fetch_realtime_droughts()
    print(f"\n3. Drought Belts: {len(droughts)} tracked.")
    if droughts:
        print(f"   Region: {droughts[0].get('region_name')} ({droughts[0].get('state_name')})")
        print(f"   Affected Districts: {droughts[0].get('affected_districts')}")
        print(f"   Soil Moisture: {droughts[0].get('soil_moisture_m3m3')} m3/m3 (Normal: {droughts[0].get('normal_soil_moisture_m3m3')})")
        print(f"   Rainfall Deficit: {droughts[0].get('rainfall_deficit_pct')}%")
        print(f"   SPI-3M: {droughts[0].get('spi_index_3month')} ({droughts[0].get('severity')})")
        print(f"   Dry Days: {droughts[0].get('consecutive_dry_days')} days")
        print(f"   Source: {droughts[0].get('source')}")

if __name__ == '__main__':
    test_live()
