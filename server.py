import http.server
import socketserver
import os
import socket
from urllib.parse import urlparse, parse_qs
import json

# Find an available port dynamically
def get_free_port():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(('', 0))
    port = s.getsockname()[1]
    s.close()
    return port

PORT = get_free_port()

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Prevent caching for quick development cycles
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

    def do_GET(self):
        parsed_url = urlparse(self.path)
        
        if parsed_url.path == '/scan':
            query_params = parse_qs(parsed_url.query)
            qr_id = query_params.get('id', [''])[0]
            dest = query_params.get('dest', [''])[0]
            
            if qr_id:
                db_path = 'scans_db.json'
                scans_db = {}
                if os.path.exists(db_path):
                    try:
                        with open(db_path, 'r') as f:
                            scans_db = json.load(f)
                    except Exception:
                        pass
                
                scans_db[qr_id] = scans_db.get(qr_id, 0) + 1
                
                with open(db_path, 'w') as f:
                    json.dump(scans_db, f)
                
            # Perform redirect
            if dest:
                self.send_response(302)
                self.send_header('Location', dest)
                self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
                self.end_headers()
                return
            else:
                self.path = '/scan.html' + ('?' + parsed_url.query if parsed_url.query else '')
            
        elif parsed_url.path == '/api/scans':
            db_path = 'scans_db.json'
            scans_db = {}
            if os.path.exists(db_path):
                try:
                    with open(db_path, 'r') as f:
                        scans_db = json.load(f)
                except Exception:
                    pass
            
            response_data = json.dumps(scans_db).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(response_data)
            return

        # Default handling
        super().do_GET()

if __name__ == '__main__':
    # Go to the directory where this script is located
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Save the selected port to a file so other scripts/subagents can read it
    with open('active_port.txt', 'w') as f:
        f.write(str(PORT))
        
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print("==================================================")
        print(" NxtQR Dashboard local server running at:")
        print(f" http://localhost:{PORT}")
        print("==================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server. Goodbye!")
