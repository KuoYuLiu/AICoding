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
    set<int> a, both;
    for (int i = 0; i < n; i++) {
        cin >> x;
        a.insert(x);
    }
    for (int i = 0; i < m; i++) {
        cin >> x;
        if (a.count(x)) both.insert(x);
    }
    if (both.empty()) cout << "none";
    bool first = true;
    for (int v : both) {
        cout << (first ? "" : " ") << v;
        first = false;
    }
    cout << "\n";
    return 0;
}
