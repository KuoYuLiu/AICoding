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

class LRUCache {
    size_t cap;
    list<pair<int, int>> order;
    map<int, list<pair<int, int>>::iterator> pos;

public:
    explicit LRUCache(size_t c) : cap(c) {}

    int get(int key) {
        if (!pos.count(key)) return -1;
        order.splice(order.begin(), order, pos[key]);
        return pos[key]->second;
    }

    void put(int key, int value) {
        if (pos.count(key)) {
            pos[key]->second = value;
            order.splice(order.begin(), order, pos[key]);
            return;
        }
        order.push_front({key, value});
        pos[key] = order.begin();
        if (order.size() > cap) {
            pos.erase(order.back().first);
            order.pop_back();
        }
    }

    vector<int> keys() const {
        vector<int> k;
        for (auto &p : order) k.push_back(p.first);
        return k;
    }
};

int main() {
    int cap, q;
    cin >> cap >> q;
    LRUCache cache(cap);
    while (q--) {
        string cmd;
        int k;
        cin >> cmd >> k;
        if (cmd == "get") cout << cache.get(k) << "\n";
        else {
            int v;
            cin >> v;
            cache.put(k, v);
        }
    }
    auto keys = cache.keys();
    for (size_t i = 0; i < keys.size(); i++) cout << (i ? " " : "") << keys[i];
    cout << "\n";
    return 0;
}
