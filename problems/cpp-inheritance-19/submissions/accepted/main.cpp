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
    string id;
    long long balance = 0;
public:
    Account(string i) : id(i) {}
    virtual ~Account() {}

    virtual string type() const = 0;
    virtual bool canWithdraw(long long x) const = 0;
    virtual void monthEnd() = 0;

    void deposit(long long x) {
        balance += x;
    }

    bool withdraw(long long x) {
        if (!canWithdraw(x)) return false;
        balance -= x;
        return true;
    }

    string show() const {
        return id + " " + type() + " " + to_string(balance);
    }
};

class Checking : public Account {
    long long limit;
public:
    Checking(string i, long long l) : Account(i), limit(l) {}
    string type() const override { return "checking"; }
    bool canWithdraw(long long x) const override { return balance - x >= -limit; }
    void monthEnd() override {
        if (balance < 0) balance -= 10;
    }
};

class Savings : public Account {
    int rate;
public:
    Savings(string i, int r) : Account(i), rate(r) {}
    string type() const override { return "savings"; }
    bool canWithdraw(long long x) const override { return x <= balance; }
    void monthEnd() override {
        balance += balance * rate / 100;
    }
};

int main() {
    map<string, Account*> accounts;
    vector<Account*> order;
    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "open") {
            string kind, id;
            long long v;
            cin >> kind >> id >> v;
            if (accounts.count(id)) {
                cout << "exists\n";
                continue;
            }
            Account* a;
            if (kind == "checking") a = new Checking(id, v);
            else a = new Savings(id, (int)v);
            accounts[id] = a;
            order.push_back(a);
            cout << "opened\n";
        } else if (cmd == "deposit" || cmd == "withdraw") {
            string id;
            long long x;
            cin >> id >> x;
            if (!accounts.count(id)) {
                cout << "no account\n";
            } else if (cmd == "deposit") {
                accounts[id]->deposit(x);
                cout << "ok\n";
            } else {
                cout << (accounts[id]->withdraw(x) ? "ok" : "fail") << "\n";
            }
        } else if (cmd == "transfer") {
            string from, to;
            long long x;
            cin >> from >> to >> x;
            if (!accounts.count(from) || !accounts.count(to)) {
                cout << "no account\n";
            } else if (accounts[from]->withdraw(x)) {
                accounts[to]->deposit(x);
                cout << "ok\n";
            } else {
                cout << "fail\n";
            }
        } else if (cmd == "month") {
            for (Account* a : order) a->monthEnd();
        } else {
            string id;
            cin >> id;
            if (!accounts.count(id)) cout << "no account\n";
            else cout << accounts[id]->show() << "\n";
        }
    }
    for (Account* a : order) delete a;
    return 0;
}
