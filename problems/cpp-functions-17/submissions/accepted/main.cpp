#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

bool canApply(char op, long long b) {
    return !((op == '/' || op == '%') && b == 0);
}

long long apply(long long a, char op, long long b) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        default: return a % b;
    }
}

int main() {
    int n;
    long long a, b, total = 0;
    char op;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> a >> op >> b;
        if (canApply(op, b)) {
            long long r = apply(a, op, b);
            cout << r << "\n";
            total += r;
        } else {
            cout << "error\n";
        }
    }
    cout << total << "\n";
    return 0;
}
