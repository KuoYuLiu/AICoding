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
    int q;
    long long sum = 0;
    cin >> q;
    while (q--) {
        string s;
        cin >> s;
        try {
            int v = parseInt(s);
            cout << v << "\n";
            sum += v;
        } catch (const invalid_argument &e) {
            cout << "not a number: " << s << "\n";
        }
    }
    cout << sum << "\n";
    return 0;
}
