#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    map<string, long long> stock;
    string op, item;
    long long qty;
    while (cin >> op && op != "end") {
        cin >> item;
        if (op == "query") {
            cout << stock[item] << "\n";
            continue;
        }
        cin >> qty;
        if (op == "add") stock[item] += qty;
        else if (stock[item] < qty) cout << "not enough " << item << "\n";
        else stock[item] -= qty;
    }
    bool any = false;
    for (auto &p : stock)
        if (p.second > 0) {
            cout << p.first << " " << p.second << "\n";
            any = true;
        }
    if (!any) cout << "empty\n";
    return 0;
}
