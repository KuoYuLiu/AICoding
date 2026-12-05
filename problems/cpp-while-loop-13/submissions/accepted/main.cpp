#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long a, b, r1, r2;
    cin >> a >> b >> r1 >> r2;
    int years = 0;
    while (a <= b && years < 1000) {
        a = a * (100 + r1) / 100;
        b = b * (100 + r2) / 100;
        years++;
    }
    if (a <= b) cout << "never\n";
    else cout << years << " " << a << " " << b << "\n";
    return 0;
}
