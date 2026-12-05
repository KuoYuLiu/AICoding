#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int digitSum(long long n) {
    if (n == 0) return 0;
    return n % 10 + digitSum(n / 10);
}

int digitRoot(long long n) {
    if (n < 10) return n;
    return digitRoot(digitSum(n));
}

int main() {
    long long n;
    cin >> n;
    cout << digitSum(n) << "\n" << digitRoot(n) << "\n";
    return 0;
}
