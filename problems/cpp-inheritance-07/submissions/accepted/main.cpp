#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
#include <memory>
using namespace std;

class Account {
protected:
    long long balance = 0;
public:
    virtual ~Account() {}

    void deposit(long long x) {
        balance += x;
    }

    virtual bool withdraw(long long x) {
        if (x > balance) {
            cout << "fail\n";
            return false;
        }
        balance -= x;
        cout << "ok\n";
        return true;
    }

    long long getBalance() const {
        return balance;
    }
};

class SavingsAccount : public Account {
    int withdrawals = 0;
public:
    bool withdraw(long long x) override {
        if (withdrawals >= 3) {
            cout << "limit\n";
            return false;
        }
        bool done = Account::withdraw(x);
        if (done) withdrawals++;
        return done;
    }

    void addInterest(int r) {
        balance += balance * r / 100;
    }
};

int main() {
    int q;
    cin >> q;
    SavingsAccount acc;
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "deposit") {
            long long x;
            cin >> x;
            acc.deposit(x);
        } else if (cmd == "withdraw") {
            long long x;
            cin >> x;
            acc.withdraw(x);
        } else if (cmd == "interest") {
            int r;
            cin >> r;
            acc.addInterest(r);
        } else {
            cout << acc.getBalance() << "\n";
        }
    }
    return 0;
}
