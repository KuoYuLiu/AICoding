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

vector<string> splitComma(const string &s) {
    vector<string> parts;
    string cur;
    for (char c : s) {
        if (c == ',') {
            parts.push_back(cur);
            cur.clear();
        } else {
            cur += c;
        }
    }
    parts.push_back(cur);
    return parts;
}

int validate(const string &line, map<string, int> &seen) {
    vector<string> f = splitComma(line);
    if (f.size() != 3) throw runtime_error("wrong field count");
    int score;
    try {
        score = parseInt(f[2]);
    } catch (const invalid_argument &e) {
        throw runtime_error("bad score");
    }
    if (score < 0 || score > 100) throw runtime_error("score out of range");
    if (seen.count(f[0])) throw runtime_error("duplicate id " + f[0]);
    seen[f[0]] = score;
    return score;
}

int main() {
    int n;
    cin >> n;
    map<string, int> seen;
    long long sum = 0;
    int ok = 0;
    for (int i = 1; i <= n; i++) {
        string line;
        cin >> line;
        try {
            sum += validate(line, seen);
            ok++;
        } catch (const runtime_error &e) {
            cout << "line " << i << ": " << e.what() << "\n";
        }
    }
    cout << "imported " << ok << "\n";
    if (ok == 0) cout << "no data\n";
    else cout << fixed << setprecision(1) << (double)sum / ok << "\n";
    return 0;
}
