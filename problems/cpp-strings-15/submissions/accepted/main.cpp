#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string line, a, b, w, out;
    getline(cin, line);
    cin >> a >> b;
    stringstream ss(line);
    while (ss >> w) {
        if (!out.empty()) out += " ";
        out += (w == a ? b : w);
    }
    cout << out << "\n";
    return 0;
}
