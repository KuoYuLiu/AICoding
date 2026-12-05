#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    string line, pair;
    getline(cin, line);
    stringstream ss(line);
    int count = 0;
    while (getline(ss, pair, ';')) {
        size_t eq = pair.find('=');
        string key = pair.substr(0, eq), value = pair.substr(eq + 1);
        cout << key << " -> " << (value.empty() ? "(empty)" : value) << "\n";
        count++;
    }
    cout << count << "\n";
    return 0;
}
