import http.server
import socketserver
import os
import socket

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
