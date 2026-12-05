#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

void withdraw(long long &balance, long long x) {
    if (x <= 0) throw invalid_argument("invalid amount");
    if (x > balance) throw runtime_error("insufficient funds");
    balance -= x;
}

void deposit(long long &balance, long long x) {
    if (x <= 0) throw invalid_argument("invalid amount");
    balance += x;
}

int main() {
    long long balance, x;
    int q;
    cin >> balance >> q;
    while (q--) {
        string op;
        cin >> op >> x;
        try {
            if (op == "withdraw") withdraw(balance, x);
            else deposit(balance, x);
        } catch (const exception &e) {
            cout << e.what() << "\n";
        }
    }
    cout << "balance " << balance << "\n";
    return 0;
}
