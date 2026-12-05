#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int m;
    cin >> m;
    map<string, set<string>> adj;
    for (int i = 0; i < m; i++) {
        string a, b;
        cin >> a >> b;
        adj[a].insert(b);
        adj[b].insert(a);
    }
    string x;
    cin >> x;
    set<string> fof;
    for (auto &f : adj[x])
        for (auto &g : adj[f])
            if (g != x && !adj[x].count(g)) fof.insert(g);
    for (auto *s : {&adj[x], &fof}) {
        if (s->empty()) cout << "none";
        bool first = true;
        for (auto &v : *s) {
            cout << (first ? "" : " ") << v;
            first = false;
        }
        cout << "\n";
    }
    return 0;
}
