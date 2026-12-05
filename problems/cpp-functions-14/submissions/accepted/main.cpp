#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

string toBase(long long n, int b) {
    const string digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (n == 0) return "0";
    string s;
    while (n > 0) {
        s = digits[n % b] + s;
        n /= b;
    }
    return s;
}

int main() {
    long long n;
    int b;
    cin >> n >> b;
    cout << toBase(n, b) << "\n";
    return 0;
}
