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

class Ticket {
public:
    static int created;
    int id;
    string owner;

    explicit Ticket(string name) : id(++created), owner(name) {}
};

int Ticket::created = 0;

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string name;
        cin >> name;
        Ticket t(name);
        cout << t.id << " " << t.owner << "\n";
    }
    cout << "total " << Ticket::created << "\n";
    return 0;
}
