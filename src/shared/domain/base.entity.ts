export abstract class BaseEntity<TProps, TId = number> {
  protected readonly _id?: TId;
  protected readonly props: TProps;

  protected constructor(props: TProps, id?: TId) {
    this._id = id;
    this.props = { ...props };
  }

  get id(): TId | undefined {
    return this._id;
  }

  equals(other?: BaseEntity<TProps, TId>): boolean {
    if (!other) {
      return false;
    }
    if (this === other) {
      return true;
    }
    if (this.constructor !== other.constructor) {
      return false;
    }
    if (this._id === undefined || this._id === null) {
      return false;
    }
    return this._id === other._id;
  }
}
