#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n, m, x;
    cin >> n >> m;
    set<int> a, b;
    for (int i = 0; i < n; i++) {
        cin >> x;
        a.insert(x);
    }
    for (int i = 0; i < m; i++) {
        cin >> x;
        b.insert(x);
    }
    set<int> u = a, ab, ba;
    for (int v : b) u.insert(v);
    for (int v : a)
        if (!b.count(v)) ab.insert(v);
    for (int v : b)
        if (!a.count(v)) ba.insert(v);
    for (auto *s : {&u, &ab, &ba}) {
        if (s->empty()) cout << "empty";
        bool first = true;
        for (int v : *s) {
            cout << (first ? "" : " ") << v;
            first = false;
        }
        cout << "\n";
    }
    return 0;
}
