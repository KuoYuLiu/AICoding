#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, p, q;
    long long total = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> p >> q;
        total += (long long)p * q;
    }
    cout << total << "\n" << (total > 1000 ? total * 9 / 10 : total) << "\n";
    return 0;
}
