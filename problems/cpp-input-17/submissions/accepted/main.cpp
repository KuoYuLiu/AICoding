#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, long long> vars;
    string cmd, name;
    long long v;
    while (cin >> cmd && cmd != "quit") {
        cin >> name;
        if (cmd == "set") {
            cin >> v;
            vars[name] = v;
        } else if (cmd == "add") {
            cin >> v;
            vars[name] += v;
        } else if (vars.count(name)) {
            cout << vars[name] << "\n";
        } else {
            cout << "undefined\n";
        }
    }
    return 0;
}
