#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long sum = 0;
    bool first = true;
    for (long long i = 1; i <= n; i++) {
        long long v = i * i;
        if (v % 3 == 0) continue;
        cout << (first ? "" : " ") << v;
        first = false;
        sum += v;
    }
    cout << "\n" << sum << "\n";
    return 0;
}
