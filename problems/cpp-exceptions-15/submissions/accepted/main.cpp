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

pair<string, int> parseLine(const string &line, int no) {
    size_t k = line.find('=');
    if (k == string::npos) throw runtime_error("line " + to_string(no) + ": missing =");
    try {
        return {line.substr(0, k), parseInt(line.substr(k + 1))};
    } catch (const invalid_argument &e) {
        throw runtime_error("line " + to_string(no) + ": bad value");
    }
}

int main() {
    int n;
    cin >> n;
    map<string, int> conf;
    for (int i = 1; i <= n; i++) {
        string line;
        cin >> line;
        try {
            auto kv = parseLine(line, i);
            conf[kv.first] = kv.second;
        } catch (const runtime_error &e) {
            cout << e.what() << "\n";
        }
    }
    long long sum = 0;
    for (auto &kv : conf) {
        cout << kv.first << "=" << kv.second << "\n";
        sum += kv.second;
    }
    cout << sum << "\n";
    return 0;
}
