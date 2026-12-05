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

int readScore(const string &s) {
    int v = parseInt(s);
    if (v < 1 || v > 100) throw out_of_range("out of range");
    return v;
}

int main() {
    string s;
    while (cin >> s) {
        try {
            int v = readScore(s);
            cout << "got " << v << "\n";
            return 0;
        } catch (const exception &e) {
            cout << "try again\n";
        }
    }
    cout << "gave up\n";
    return 0;
}
