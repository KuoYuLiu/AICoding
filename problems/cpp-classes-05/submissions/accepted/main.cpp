#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
using namespace std;

class Account {
    long long balance = 0;

public:
    void deposit(long long x) {
        balance += x;
    }

    bool withdraw(long long x) {
        if (x > balance) return false;
        balance -= x;
        return true;
    }

    long long getBalance() const {
        return balance;
    }
};

int main() {
    Account acc;
    int q;
    cin >> q;
    while (q--) {
        string op;
        long long x;
        cin >> op >> x;
        if (op == "deposit") acc.deposit(x);
        else if (!acc.withdraw(x)) cout << "insufficient\n";
    }
    cout << acc.getBalance() << "\n";
    return 0;
}
