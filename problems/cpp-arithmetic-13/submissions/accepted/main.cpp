#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long a, b, m;
    cin >> a >> b >> m;
    long long result = 1 % m, base = a % m;
    while (b > 0) {
        if (b % 2 == 1) result = result * base % m;
        base = base * base % m;
        b /= 2;
    }
    cout << result << "\n";
    return 0;
}
