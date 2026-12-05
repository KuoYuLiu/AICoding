#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long m;
        int v, a, b;
        cin >> m >> v >> a >> b;
        long long price = m;
        if (v == 1 && m >= 1000) price = price * 9 / 10;
        if (a >= 65 || a <= 12) price = max(0LL, price - 50);
        if (v == 1 && b == 1) price = max(0LL, price - 100);
        cout << price << "\n";
        if (v == 0 && m >= 3000) cout << "gift\n";
    }
    return 0;
}
