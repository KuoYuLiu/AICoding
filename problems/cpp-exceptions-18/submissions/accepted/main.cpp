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

void transfer(map<string, long long> &bal, const string &from, const string &to, long long amt) {
    if (!bal.count(from)) throw runtime_error("unknown account " + from);
    if (!bal.count(to)) throw runtime_error("unknown account " + to);
    if (bal[from] < amt) throw runtime_error("insufficient funds in " + from);
    bal[from] -= amt;
    bal[to] += amt;
}

int main() {
    int n, t;
    cin >> n;
    map<string, long long> bal;
    for (int i = 0; i < n; i++) {
        string name;
        long long b;
        cin >> name >> b;
        bal[name] = b;
    }
    cin >> t;
    while (t--) {
        int k;
        cin >> k;
        vector<string> from(k), to(k);
        vector<long long> amt(k);
        for (int i = 0; i < k; i++) cin >> from[i] >> to[i] >> amt[i];
        map<string, long long> backup = bal;
        try {
            for (int i = 0; i < k; i++) transfer(bal, from[i], to[i], amt[i]);
            cout << "commit\n";
        } catch (const runtime_error &e) {
            bal = backup;
            cout << "rollback: " << e.what() << "\n";
        }
    }
    for (auto &kv : bal) cout << kv.first << " " << kv.second << "\n";
    return 0;
}
