#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    long long x, first, second = 0;
    bool has = false;
    cin >> n >> first;
    for (int i = 1; i < n; i++) {
        cin >> x;
        if (x > first) {
            second = first;
            first = x;
            has = true;
        } else if (x < first && (!has || x > second)) {
            second = x;
            has = true;
        }
    }
    if (has) cout << second << "\n";
    else cout << "none\n";
    return 0;
}
