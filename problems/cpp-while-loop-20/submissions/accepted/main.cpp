#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int p, x, total = 0;
    cin >> p;
    while (total < p && cin >> x) {
        total += x;
        cout << total << "\n";
    }
    int change = total - p;
    if (change == 0) {
        cout << "exact\n";
        return 0;
    }
    int coins[] = {1000, 500, 100, 50, 10, 5, 1};
    bool first = true;
    for (int c : coins) {
        if (change >= c) {
            cout << (first ? "" : " ") << c << "x" << change / c;
            first = false;
            change %= c;
        }
    }
    cout << "\n";
    return 0;
}
