#include <iostream>
using namespace std;

int main() {
    long long a, b;
    char op;
    while (cin >> a >> op >> b) {
        if ((op == '/' || op == '%') && b == 0) cout << "error\n";
        else if (op == '+') cout << a + b << "\n";
        else if (op == '-') cout << a - b << "\n";
        else if (op == '*') cout << a * b << "\n";
        else if (op == '/') cout << a / b << "\n";
        else cout << a % b << "\n";
    }
    return 0;
}
