#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long a, d, n;
    cin >> a >> d >> n;
    long long last = a + (n - 1) * d;
    cout << last << " " << (a + last) * n / 2 << "\n";
    return 0;
}
