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

long long parseOne(const string &token, int pos) {
    try {
        return parseInt(token);
    } catch (const invalid_argument &e) {
        throw runtime_error("error at position " + to_string(pos) + ": " + token);
    }
}

long long sumAll(const vector<string> &tokens) {
    long long sum = 0;
    for (size_t i = 0; i < tokens.size(); i++) sum += parseOne(tokens[i], i + 1);
    return sum;
}

int main() {
    vector<string> tokens;
    string s;
    while (cin >> s) tokens.push_back(s);
    try {
        cout << sumAll(tokens) << "\n";
    } catch (const runtime_error &e) {
        cout << e.what() << "\n";
    }
    return 0;
}
