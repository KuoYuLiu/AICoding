#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long n;
    cin >> n;
    int small = (int)((unsigned)(int)n * (unsigned)(int)n * (unsigned)(int)n);
    long long big = n * n * n;
    if (small != big) cout << "overflow\n";
    else cout << big << "\n";
    return 0;
}
