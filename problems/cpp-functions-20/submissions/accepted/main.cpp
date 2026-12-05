#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

void add(vector<int> &s, int x) {
    s.push_back(x);
}

void removeAt(vector<int> &s, int i) {
    if (i < 1 || i > (int)s.size()) cout << "invalid\n";
    else s.erase(s.begin() + i - 1);
}

void printAll(const vector<int> &s) {
    if (s.empty()) cout << "empty";
    for (size_t i = 0; i < s.size(); i++) cout << (i ? " " : "") << s[i];
    cout << "\n";
}

void stats(const vector<int> &s) {
    if (s.empty()) {
        cout << "empty\n";
        return;
    }
    int hi = s[0], lo = s[0], sum = 0;
    for (int x : s) {
        hi = max(hi, x);
        lo = min(lo, x);
        sum += x;
    }
    cout << hi << " " << lo << " " << fixed << setprecision(2) << (double)sum / s.size() << "\n";
}

int main() {
    int q;
    cin >> q;
    vector<int> scores;
    while (q--) {
        string cmd;
        cin >> cmd;
        if (cmd == "add") {
            int x;
            cin >> x;
            add(scores, x);
        } else if (cmd == "del") {
            int i;
            cin >> i;
            removeAt(scores, i);
        } else if (cmd == "list") {
            printAll(scores);
        } else {
            stats(scores);
        }
    }
    return 0;
}
