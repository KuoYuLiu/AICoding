#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n, x;
    cin >> n;
    set<int> s;
    for (int i = 0; i < n; i++) {
        cin >> x;
        s.insert(x);
    }
    cout << s.size() << "\n";
    bool first = true;
    for (int v : s) {
        cout << (first ? "" : " ") << v;
        first = false;
    }
    cout << "\n";
    return 0;
}
