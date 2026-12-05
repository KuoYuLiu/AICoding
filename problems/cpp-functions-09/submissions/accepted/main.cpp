#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

int reverseNum(int n) {
    int r = 0;
    while (n > 0) {
        r = r * 10 + n % 10;
        n /= 10;
    }
    return r;
}

bool isPal(int n) {
    return reverseNum(n) == n;
}

int main() {
    int a, b, count = 0, last = -1;
    cin >> a >> b;
    for (int x = a; x <= b; x++)
        if (isPal(x)) {
            count++;
            last = x;
        }
    if (count == 0) cout << "none\n";
    else cout << count << "\n" << last << "\n";
    return 0;
}
