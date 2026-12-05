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

class Listener {
public:
    string name;

    Listener(string n) : name(n) {}
    virtual ~Listener() {}
    virtual void onEvent(const string& topic, long long value) = 0;
};

class Printer : public Listener {
public:
    Printer(string n) : Listener(n) {}
    void onEvent(const string& topic, long long value) override {
        cout << name << " got " << topic << " " << value << "\n";
    }
};

class Summer : public Listener {
    long long total = 0;
public:
    Summer(string n) : Listener(n) {}
    void onEvent(const string&, long long value) override {
        total += value;
        cout << name << " total " << total << "\n";
    }
};

class Alert : public Listener {
    long long limit;
public:
    Alert(string n, long long l) : Listener(n), limit(l) {}
    void onEvent(const string&, long long value) override {
        if (value > limit) cout << name << " ALERT " << value << "\n";
    }
};

struct Subscription {
    string topic;
    Listener* listener;
};

int main() {
    vector<Subscription> subs;
    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "sub") {
            string kind, name, topic;
            cin >> kind >> name >> topic;
            Listener* l;
            if (kind == "printer") l = new Printer(name);
            else if (kind == "summer") l = new Summer(name);
            else {
                long long limit;
                cin >> limit;
                l = new Alert(name, limit);
            }
            subs.push_back({topic, l});
        } else if (cmd == "unsub") {
            string name;
            cin >> name;
            bool found = false;
            for (size_t k = 0; k < subs.size(); k++) {
                if (subs[k].listener->name == name) {
                    delete subs[k].listener;
                    subs.erase(subs.begin() + k);
                    found = true;
                    break;
                }
            }
            if (!found) cout << "no such listener\n";
        } else {
            string topic;
            long long value;
            cin >> topic >> value;
            bool any = false;
            for (Subscription& s : subs) {
                if (s.topic == topic) {
                    s.listener->onEvent(topic, value);
                    any = true;
                }
            }
            if (!any) cout << "no subscribers\n";
        }
    }
    for (Subscription& s : subs) delete s.listener;
    return 0;
}
