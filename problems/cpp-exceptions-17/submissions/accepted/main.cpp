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

long long evaluate(const string &line) {
    vector<long long> st;
    stringstream ss(line);
    string tok;
    while (ss >> tok) {
        if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
            if (st.size() < 2) throw runtime_error("stack underflow");
            long long b = st.back();
            st.pop_back();
            long long a = st.back();
            st.pop_back();
            if (tok == "/" && b == 0) throw runtime_error("division by zero");
            st.push_back(tok == "+" ? a + b : tok == "-" ? a - b : tok == "*" ? a * b : a / b);
        } else {
            try {
                st.push_back(parseInt(tok));
            } catch (const invalid_argument &e) {
                throw runtime_error("bad token: " + tok);
            }
        }
    }
    if (st.size() != 1) throw runtime_error(st.empty() ? "stack underflow" : "too many values");
    return st[0];
}

int main() {
    int q;
    cin >> q;
    string line;
    getline(cin, line);
    while (q--) {
        getline(cin, line);
        try {
            cout << evaluate(line) << "\n";
        } catch (const runtime_error &e) {
            cout << e.what() << "\n";
        }
    }
    return 0;
}
