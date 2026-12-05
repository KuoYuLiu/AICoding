#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

string toBin(int n) {
    if (n < 2) return to_string(n);
    return toBin(n / 2) + to_string(n % 2);
}

int main() {
    int q, x;
    cin >> q;
    for (int i = 0; i < q; i++) {
        cin >> x;
        cout << toBin(x) << "\n";
    }
    return 0;
}
