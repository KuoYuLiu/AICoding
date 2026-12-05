#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long a, b;
        char op;
        cin >> a >> op >> b;
        switch (op) {
        case '+': cout << a + b << "\n"; break;
        case '-': cout << a - b << "\n"; break;
        case '*': cout << a * b << "\n"; break;
        case '/':
        case '%':
            if (b == 0) cout << "error\n";
            else cout << (op == '/' ? a / b : a % b) << "\n";
            break;
        default: cout << "unknown\n";
        }
    }
    return 0;
}
