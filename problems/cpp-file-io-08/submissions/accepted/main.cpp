#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int n;
    cin >> n;
    {
        ofstream out("config.txt");
        for (int i = 0; i < n; i++) {
            string s;
            cin >> s;
            out << s << "\n";
        }
    }
    string key, line, ans = "missing";
    cin >> key;
    ifstream in("config.txt");
    while (getline(in, line)) {
        size_t k = line.find('=');
        if (line.substr(0, k) == key) {
            ans = line.substr(k + 1);
            break;
        }
    }
    cout << ans << "\n";
    return 0;
}
