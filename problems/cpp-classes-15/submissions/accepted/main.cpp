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

class Book {
public:
    bool out = false;
    int times = 0;
};

class Library {
    map<string, Book> books;

public:
    string add(const string &t) {
        if (books.count(t)) return "exists";
        books[t] = Book();
        return "";
    }

    string borrow(const string &t) {
        if (!books.count(t)) return "no such book";
        Book &b = books[t];
        if (b.out) return "unavailable";
        b.out = true;
        b.times++;
        return "ok";
    }

    string giveBack(const string &t) {
        if (!books.count(t)) return "no such book";
        Book &b = books[t];
        if (!b.out) return "not borrowed";
        b.out = false;
        return "ok";
    }

    void report() const {
        for (auto &kv : books) cout << kv.first << " " << (kv.second.out ? "out" : "in") << " " << kv.second.times << "\n";
    }
};

int main() {
    Library lib;
    int q;
    cin >> q;
    while (q--) {
        string cmd, t, msg;
        cin >> cmd;
        if (cmd == "report") {
            lib.report();
            continue;
        }
        cin >> t;
        if (cmd == "add") msg = lib.add(t);
        else if (cmd == "borrow") msg = lib.borrow(t);
        else msg = lib.giveBack(t);
        if (!msg.empty()) cout << msg << "\n";
    }
    return 0;
}
