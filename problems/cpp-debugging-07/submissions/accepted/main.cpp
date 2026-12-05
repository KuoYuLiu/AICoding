#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int n, x;
    long long prod = 1;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        prod *= x;
    }
    cout << prod << "\n";
    return 0;
}
