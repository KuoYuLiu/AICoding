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
    set<int> seen;
    for (int i = 1; i <= n; i++) {
        cin >> x;
        if (seen.count(x)) {
            cout << x << " " << i << "\n";
            return 0;
        }
        seen.insert(x);
    }
    cout << "none\n";
    return 0;
}
