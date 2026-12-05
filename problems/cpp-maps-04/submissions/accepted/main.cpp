#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n, q, x;
    cin >> n;
    set<int> s;
    for (int i = 0; i < n; i++) {
        cin >> x;
        s.insert(x);
    }
    cin >> q;
    while (q--) {
        cin >> x;
        cout << (s.count(x) ? "yes" : "no") << "\n";
    }
    return 0;
}
