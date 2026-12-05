#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long n, x = 1;
    int k = 0;
    cin >> n;
    while (x <= n) {
        x *= 2;
        k++;
    }
    cout << x << " " << k << "\n";
    return 0;
}
