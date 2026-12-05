#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

int parseInt(const string &s) {
    size_t pos = 0;
    int v = stoi(s, &pos);
    if (pos != s.size()) throw invalid_argument("bad number");
    return v;
}

int main() {
    string line, s;
    getline(cin, line);
    stringstream ss(line);
    long long sum = 0;
    int ok = 0, bad = 0;
    while (ss >> s) {
        try {
            sum += parseInt(s);
            ok++;
        } catch (const invalid_argument &e) {
            bad++;
        }
    }
    if (ok == 0) cout << "no data\n";
    else cout << fixed << setprecision(2) << (double)sum / ok << "\n";
    cout << bad << "\n";
    return 0;
}
