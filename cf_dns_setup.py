#!/usr/bin/env python3
"""Cloudflare DNS setup - token passed as argument"""

import subprocess
import json
import sys

def main():
    if len(sys.argv) < 2:
        print("Použitie: python cf_dns_setup.py <CLOUDFLARE_API_TOKEN>")
        print("\nKde získať token:")
        print("1. Cloudflare dashboard → User Profile (ikona vpravo hore)")
        print("2. API Tokens → Create Token")
        print("3. Template: 'Edit zone DNS'")
        print("4. Scope: veritaslibera.eu")
        print("5. Copy the token")
        sys.exit(1)
    
    token = sys.argv[1].strip()
    domain = "veritaslibera.eu"
    worker_name = "veritasliberaweb"
    
    print(f"\nSetting up DNS for {domain} → {worker_name}...")
    
    # Step 1: Get account ID
    print("[1/4] Overing Cloudflare API...")
    result = subprocess.run(
        ['curl', '-s', 'https://api.cloudflare.com/client/v4/accounts',
         '-H', f'Authorization: Bearer {token}',
         '-H', 'Content-Type: application/json'],
        capture_output=True, text=True, timeout=10
    )
    
    try:
        accounts = json.loads(result.stdout)
        if not accounts['success']:
            print(f"❌ API error: {accounts.get('errors', [{}])[0].get('message', 'Unknown error')}")
            sys.exit(1)
        
        account_id = accounts['result'][0]['id']
        print(f"✅ Account: {account_id}")
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
    
    # Step 2: Get zone ID
    print(f"\n[2/4] Hľadanie zóny pre {domain}...")
    result = subprocess.run(
        ['curl', '-s', f'https://api.cloudflare.com/client/v4/zones?name={domain}',
         '-H', f'Authorization: Bearer {token}',
         '-H', 'Content-Type: application/json'],
        capture_output=True, text=True, timeout=10
    )
    
    try:
        zones = json.loads(result.stdout)
        if not zones['success']:
            print(f"❌ API error: {zones.get('errors', [{}])[0].get('message', 'Unknown error')}")
            sys.exit(1)
        
        zone_id = zones['result'][0]['id']
        print(f"✅ Zone: {zone_id}")
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
    
    # Step 3: Add DNS record
    print(f"\n[3/4] Pridávanie DNS záznamu...")
    
    dns_payload = json.dumps({
        "type": "CNAME",
        "name": domain,
        "content": f"{worker_name}.workers.dev",
        "ttl": 1,
        "proxied": True
    }).encode('utf-8')
    
    result = subprocess.run(
        ['curl', '-s', f'https://api.cloudflare.com/client/v4/zones/{zone_id}/dns_records',
         '-X', 'POST',
         '-H', f'Authorization: Bearer {token}',
         '-H', 'Content-Type: application/json',
         '--data', dns_payload],
        capture_output=True, text=True, timeout=10
    )
    
    try:
        dns_result = json.loads(result.stdout)
        if not dns_result['success']:
            print(f"❌ DNS error: {dns_result.get('errors', [{}])[0].get('message', 'Unknown error')}")
            sys.exit(1)
        
        dns_record_id = dns_result['result']['id']
        print(f"✅ DNS záznam: {dns_record_id}")
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
    
    # Step 4: Add custom domain to worker
    print(f"\n[4/4] Pripájanie domény k workeru...")
    
    # Try to add domain via Pages API
    pages_payload = json.dumps({
        "custom_domain": domain
    }).encode('utf-8')
    
    # For now, just confirm DNS is set
    print(f"\n{'='*60}")
    print("✅ DNS SETUP HOTOVO!")
    print(f"{'='*60}")
    print(f"\nDNS: {domain} → {worker_name}.workers.dev")
    print(f"\nĎalší krok - manuálne pridať custom domain:")
    print(f"1. Cloudflare → Workers & Pages → veritasliberaweb")
    print(f"2. Domains → Add custom domain → {domain}")
    print(f"3. Cloudflare overí DNS (už je nastavený)")
    print(f"\nURL: https://{worker_name}.milos-niznansky.workers.dev")
    print(f"Custom: https://{domain}")
    print("="*60)

if __name__ == "__main__":
    main()
